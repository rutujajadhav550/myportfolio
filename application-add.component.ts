import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { ApplicationService, HelperService, LabelService, SessionService,QuoteService } from 'src/app/shared/_services';

import { View } from 'src/app/shared/_models';
import { Observable } from 'rxjs';
import { Router,ActivatedRoute } from '@angular/router';
import { ModalService } from 'src/app/shared/_directives';


@Component({
  selector: 'app-application-add',
  templateUrl: './application-add.component.html',
  styleUrls: ['./application-add.component.scss']
})
export class ApplicationAddComponent implements OnInit {
  public minDate: Date = this._helper.minDate;
  public datepickerFormat: string = this._helper.datepickerFormat;
  public applicationForm: FormGroup;

  public dob = new FormControl(null, [Validators.required]);

  public submitted = false;

  public masterdata: any;
  public applications: Array<any> = [];
  public area: Array<any> = [];
  public services: Array<any> = [];
  public stages: Array<any> = [];
  public status: Array<any> = [];  
  public employee: Array<any> = [];
  public customers: Array<any> = [];
  public customertypes: Array<any> = [];
  public enquirys: Array<any> = [];
  public opportunitys: Array<any> = [];
  public quotes: Array<any> = [];
  public departments: Array<any> = [];
  
  public labels$: Observable<{ [key: string]: string }>;
  fileToUpload1: File = null;
  fileToUpload2: File = null;
  fileToUpload3: File = null;
  public quoteId: number;
  public quote: any;
  public QuoteCode: string;

  // convenience getter for easy access to form fields
  get f() { return this.applicationForm.controls; }

  constructor(
    private _application: ApplicationService,
    private _quote: QuoteService,
    private _helper: HelperService,
    private formBuilder: FormBuilder,
    private _session: SessionService,
    private modalService: ModalService,
    private _label: LabelService,
    private route: ActivatedRoute,
    private router: Router) {

      this.route.params.subscribe(params => {
        this.quoteId = params['id'];
        console.log("Quote Id",this.quoteId);
        this._quote.getquoteById(this.quoteId);
      });
   

    this._application.applicationMasterData();
  }

  ngOnInit() {
    this.masterdata = this._helper.getSiteMasterData();
    this._application.applications.subscribe(result => {
      this.applications = result;
    });
    this._application.services.subscribe(result => {
      this.services = result;
    });
    this._application.stages.subscribe(result => {
      this.stages = result;
    });
    this._application.status.subscribe(result => {
      this.status = result;
    });
    this._application.employee.subscribe(result => {
      this.employee = result;
     // console.log("employee list",this.employee);
    });
    this._application.customer.subscribe(result => {
      this.customers = result;
    });
    this._application.enquiry.subscribe(result => {
      this.enquirys = result;
    });
    this._application.opportunity.subscribe(result => {
      this.opportunitys = result;
    });
    this._application.quote.subscribe(result => {
      this.quotes = result;
    });
    this._application.departments.subscribe(result => {
      this.departments = result;
    });
    this.createForm();
   /* this._label.labelNotifier().subscribe(x => {
      if (x === View.applicationAddEdit || x === View.Dashboard) {
        this.labels$ = this._label.getLabels(View.applicationAddEdit);
      }
    }); */
    this._quote.quote.subscribe(x => {
      if (!this._helper.isEmpty(x)) {
        if (x.isactive) {
          this.quote = Object.assign({}, x);
          this.QuoteCode=x.code;
          this.prepareFormModel(x);
        } else {
          this.router.navigate(['/error/404']);
        }
      }
    });


  }

  prepareFormModel(quote) {
    this.applicationForm.patchValue({
      
      id: quote.id,
      rootid: quote.rootid,
      projectname: quote.quotename,
      opportunityid: quote.opportunityid,
      quoteid: quote.quotenumber,
      statusid: quote.statusid,
      description: quote.description,
      freightcharges: quote.freightcharges,
      tax:quote.tax
    });
  }

  createForm() {

    this.applicationForm = this.formBuilder.group({
      id: [0],
      rootid: this._session.getRootId(),
      projectname: [null, [Validators.required]],
      projectleadid: [0, [Validators.required]],
      departmentid: [0, [Validators.required]],
      opportunityid: [0, [Validators.required]],
      quoteid: [0, [Validators.required]],
      stageid: [0, [Validators.required]],
      statusid: [0, [Validators.required]],
      totalcost: [0],
      description: [null],
      attachment1: [null],
      attachment2: [null],
      attachment3: [null],
      approvedcost: [0],
      serviceid: [0, [Validators.required]],
      additionaldetails: [null],
      completiondate: [null],
      percentagecompleted: [0,[Validators.required, Validators.pattern('[0-9]*')]],
      freightcharges:[null],
      tax:[0],
      type:[null, [Validators.required]],
      projecthealth:[null, [Validators.required]]


    });

  }

  onReset() {
    this.submitted = false;
    this.applicationForm.reset();
    this.applicationForm.patchValue({
      id: 0,
      rootid: this._session.getRootId(),
      projectname: '',
      projectleadid: 0,
      departmentid: 0,
      opportunityid: 0,
      quoteid: 0,
      stageid: 0,
      statusid: 0,
      totalcost: 0,
      description: '',
      attachment1: '',
      attachment2: '',
      attachment3: '',
      approvedcost: 0,
      serviceid: 0,
      additionaldetails: '',
      completiondate: null,
      percentagecompleted: 0,

      freightcharges:'',
      tax:0,
      type:'',
      projecthealth:'',

      applicationid: 0,
      actiondate: null,

      isdeleted: false,
      isactive: true,
      createdat: null,
      createdby: '',
      updatedat: null,
      updatedby: '',

      servicename: '',
      statusname: '',
      quotename: '',
      departmentname: '',
      customername: ''
    });
  }
  handleFileInput1(files: FileList) {
    this.fileToUpload1 = files.item(0);
  }
  handleFileInput2(files: FileList) {
    this.fileToUpload2 = files.item(0);
  }
  handleFileInput3(files: FileList) {
    this.fileToUpload3 = files.item(0);
  }
  onSubmit() {
    this.submitted = true;
    if (this.applicationForm.invalid) {
       this.modalService.open('addapplicationerrormsgbox');
      return;
    }

    let data = {
      ...this.applicationForm.value,
    };
    let cdate: string;
    if(data.completiondate==null){ cdate=null;   }
    else{ cdate=data.completiondate;}

    data = {
      ...data,
      completiondate: cdate,
    };

    console.log("Add application request",data);

    this._application.addapplication(data).subscribe(x => {
      if (this.fileToUpload1 != null) {
        const formData: FormData = new FormData();
        formData.append('file1', this.fileToUpload1, this.fileToUpload1.name);
        formData.append('id', x);
        console.log('File Upload Id', x);
        this._application.fileupload(formData).subscribe(_ => {
        });
      }
      if (this.fileToUpload2 != null) {
        const formData: FormData = new FormData();
        formData.append('file2', this.fileToUpload2, this.fileToUpload2.name);
        formData.append('id', x);
        console.log('File Upload Id', x);
        this._application.fileupload(formData).subscribe(_ => {
        });
      }
      if (this.fileToUpload3 != null) {
        const formData: FormData = new FormData();
        formData.append('file3', this.fileToUpload3, this.fileToUpload3.name);
        formData.append('id', x);
        console.log('File Upload Id', x);
        this._application.fileupload(formData).subscribe(_ => {
        });
      }
        this.router.navigate([`/application`]);

          
    });
  }

  closeModal(id) {
    this.modalService.close(id);
  }
  onQuoteCode(){
    this.router.navigate(["/quote/edit/"+this.quoteId]);
  }
}
